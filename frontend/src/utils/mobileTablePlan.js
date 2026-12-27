// Only secondary display fields may collapse. Action and edit controls stay visible.
export function getMobileColumnPlan(labels, details = [], primaryLabel) {
  const optional = new Set(details);
  const requestedPrimary = labels.indexOf(primaryLabel);
  const primaryIndex = requestedPrimary >= 0 ? requestedPrimary : 0;
  return labels.map((label, index) => ({
    label,
    primary: index === primaryIndex,
    action: /^(actions?)$/i.test(label),
    name: /^(name|product|customer|category)$/i.test(label),
    detail: index !== primaryIndex && optional.has(label) && !/^(actions?|qty|quantity|rate)$/i.test(label),
  }));
}
