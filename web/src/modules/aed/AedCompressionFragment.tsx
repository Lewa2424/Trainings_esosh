import { useMemo } from 'react'
import {
  CompressionRhythm,
  type CompressionSessionConfig,
} from '../../mechanics/CompressionRhythm'
import type { RhythmSummary } from '../../mechanics/compressionRhythmLogic'
import { t } from '../../content/i18n'
import { AED_CPR_FRAGMENT } from './aedTypes'

interface Props {
  trainMode: boolean
  onComplete: (ok: boolean, meta: Record<string, number | string | boolean>) => void
}

/**
 * Short CPR resume after AED command — uses shared CompressionRhythm (M08).
 * Educational fragment only; not a full 2-minute clinical cycle.
 */
export function AedCompressionFragment({ trainMode, onComplete }: Props) {
  const cfg = AED_CPR_FRAGMENT

  const config = useMemo<CompressionSessionConfig>(
    () => ({
      sceneAssetId: cfg.sceneAssetId,
      requireRegionId: cfg.requireRegionId,
      regions: cfg.regions,
      durationMs: cfg.durationMs,
      targetBpm: cfg.targetBpm,
      goodIntervalMs: cfg.goodIntervalMs,
      minAccuracy: cfg.minAccuracy,
      minRhythmRatio: cfg.minRhythmRatio,
      minPresses: cfg.minPresses,
      trainMode,
      showRateFeedback: trainMode,
    }),
    [cfg, trainMode],
  )

  function handleComplete(passed: boolean, metrics: RhythmSummary) {
    onComplete(trainMode ? true : passed, {
      presses: metrics.presses,
      accuracy: Number(metrics.accuracy.toFixed(3)),
      rhythmRatio: Number(metrics.rhythmRatio.toFixed(3)),
      avgBpm: Math.round(metrics.avgBpm),
      educationalFragment: true,
      notFullCprCycle: true,
    })
  }

  return (
    <div className="aed-cpr">
      <p className="aed-cpr__banner" role="status">
        {t('m10.cpr.banner')}
      </p>
      <CompressionRhythm
        config={config}
        showHintRegion={trainMode}
        onComplete={handleComplete}
        footer={<p className="aed-cpr__note">{t('m10.cpr.note')}</p>}
      />
    </div>
  )
}
