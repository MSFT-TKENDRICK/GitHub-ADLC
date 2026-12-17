// Seven SDLC stages used by the ribbon. `scope` says what THIS talk can honestly show for the stage.
//   demo     = covered by the recorded ADLC run in this deck (fake runner; no human approval step ran)
//   platform = a GitHub platform capability we map but do not demonstrate
//   yours    = a control the institution owns (we show where the hand-off is)
export const STAGES = [
  { id: 'intent',  label: 'Intent',  icon: 'light-bulb',  scope: 'demo' },
  { id: 'spec',    label: 'Spec',    icon: 'book',        scope: 'demo' },
  { id: 'build',   label: 'Build',   icon: 'code',        scope: 'demo' },
  { id: 'verify',  label: 'Verify',  icon: 'beaker',      scope: 'demo' },
  { id: 'review',  label: 'Review',  icon: 'shield-lock', scope: 'platform' },
  { id: 'release', label: 'Release', icon: 'rocket',      scope: 'platform' },
  { id: 'operate', label: 'Operate', icon: 'graph',       scope: 'yours' },
]

export const SCOPE_LABEL = {
  demo: 'In the recorded run',
  platform: 'GitHub platform capability',
  yours: 'Your control',
}
