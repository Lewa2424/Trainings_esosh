/**
 * M09 compression phase — thin shell over shared CompressionRhythm.
 * Pass/fail for the cycle still uses M09 `compressionPhasePassed` (onComplete metrics).
 * Ventilation stays local (VentilationHold).
 */

import { useEffect, useMemo, useRef } from 'react'
import type { SceneHotspot } from '../../engine/types'
import {
  CompressionRhythm,
  type CompressionSessionEvent as SharedCompressionEvent,
} from '../../mechanics/CompressionRhythm'
import type { RhythmSummary } from '../../mechanics/compressionRhythmLogic'
import { t } from '../../content/i18n'
import { GOOD_INTERVAL_MS, TARGET_BPM } from './cycleLogic'
import type { CompressionSessionEvent, CompressionSessionMetrics } from './types'

const REGION: SceneHotspot = {
  id: 'sternum-lower',
  shape: 'ellipse',
  cx: 0.5,
  cy: 0.58,
  rx: 0.12,
  ry: 0.18,
}

export interface CompressionBoardProps {
  targetPressCount: number
  trainMode: boolean
  showRateFeedback: boolean
  disabled?: boolean
  resetToken: number
  onEvent: (event: CompressionSessionEvent) => void
  onComplete: (passed: boolean, metrics: CompressionSessionMetrics) => void
  /** Live counters for sidebar HUD (avoid duplicating meters in the scene). */
  onLiveStats?: (stats: {
    presses: number
    target: number
    bpm: number | null
  }) => void
}

function toM09Metrics(
  summary: RhythmSummary,
  pauseCount: number,
): CompressionSessionMetrics {
  return {
    presses: summary.presses,
    accuracy: summary.accuracy,
    rhythmRatio: summary.rhythmRatio,
    avgBpm: summary.avgBpm,
    goodIntervals: summary.goodIntervals,
    pauseCount,
  }
}

export function CompressionBoard({
  targetPressCount,
  trainMode,
  showRateFeedback,
  disabled,
  resetToken,
  onEvent,
  onComplete,
  onLiveStats,
}: CompressionBoardProps) {
  const pauseCountRef = useRef(0)
  const onEventRef = useRef(onEvent)
  const onCompleteRef = useRef(onComplete)
  const onLiveStatsRef = useRef(onLiveStats)
  onEventRef.current = onEvent
  onCompleteRef.current = onComplete
  onLiveStatsRef.current = onLiveStats

  useEffect(() => {
    pauseCountRef.current = 0
    onEventRef.current({ type: 'reset' })
    onLiveStatsRef.current?.({
      presses: 0,
      target: targetPressCount,
      bpm: null,
    })
  }, [resetToken, targetPressCount])

  const config = useMemo(
    () => ({
      sceneAssetId: 'hands-a',
      requireRegionId: 'sternum-lower',
      regions: [REGION],
      targetPressCount,
      // Safety ceiling only — primary end is targetPressCount
      durationMs: Math.max(90_000, targetPressCount * 1500),
      targetBpm: TARGET_BPM,
      goodIntervalMs: GOOD_INTERVAL_MS,
      minAccuracy: trainMode ? 0.7 : 0.85,
      minRhythmRatio: trainMode ? 0 : 0.55,
      minPresses: targetPressCount,
      trainMode,
      showRateFeedback,
    }),
    [targetPressCount, trainMode, showRateFeedback],
  )

  function handleEvent(event: SharedCompressionEvent) {
    if (event.type === 'reset') {
      pauseCountRef.current = 0
      onEventRef.current({ type: 'reset' })
      onLiveStatsRef.current?.({
        presses: 0,
        target: targetPressCount,
        bpm: null,
      })
      return
    }
    if (event.type === 'pause') {
      pauseCountRef.current += 1
      onEventRef.current({ type: 'pause', at: event.at })
      return
    }
    if (event.type === 'press') {
      onLiveStatsRef.current?.({
        presses: event.count,
        target: targetPressCount,
        bpm: event.bpm,
      })
      onEventRef.current({
        type: 'press',
        ok: event.ok,
        at: event.at,
        intervalMs: event.intervalMs,
        goodInterval: event.goodInterval,
      })
      return
    }
    if (event.type === 'complete') {
      const metrics = toM09Metrics(event.metrics, pauseCountRef.current)
      onEventRef.current({ type: 'complete', metrics, passed: event.passed })
      onCompleteRef.current(event.passed, metrics)
    }
  }

  if (disabled) {
    return (
      <div className="m09-comp">
        {trainMode ? (
          <p className="m09-hint">{t('m09.comp.controlHint')}</p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="m09-comp">
      {trainMode ? (
        <p className="m09-hint">{t('m09.comp.controlHint')}</p>
      ) : (
        <p className="m09-hint">{t('m09.comp.examMeters')}</p>
      )}
      <CompressionRhythm
        key={resetToken}
        config={config}
        showHintRegion={trainMode}
        onEvent={handleEvent}
        footer={
          <p className="m09-note" style={{ marginTop: '0.5rem' }}>
            {t('m09.comp.honesty')}
          </p>
        }
      />
    </div>
  )
}
