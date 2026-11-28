'use strict';

// Sponge hashes, XOF output lengths and the underlying permutation are different
// scientific targets. Domain separation is part of the function's identity.
function spongeVariantErrors(variant, variants, ciphers) {
  const s = variant.sponge;
  if (!s) return [];
  const errors = [], family = ciphers.find(c => c.id === variant.family);
  const permutation = variants.find(v => v.id === s.permutation_variant_id);
  if (!['hash_function', 'xof'].includes(family?.primitive_type)) errors.push('sponge target requires a hash or XOF family');
  if (variant.compression || variant.key_bits !== undefined || variant.block_bits !== undefined) errors.push('sponge inputs are not cipher keys or blocks');
  if (!permutation || permutation.sponge || permutation.compression || ciphers.find(c => c.id === permutation.family)?.primitive_type !== 'permutation') errors.push('sponge requires a registered permutation dependency');
  else {
    if (variant.full_rounds !== permutation.full_rounds) errors.push('sponge rounds count underlying permutation rounds');
    if (s.state_bits !== permutation.state_bits) errors.push('sponge state width must match its permutation dependency');
  }
  if (s.rate_bits + s.capacity_bits !== s.state_bits) errors.push('sponge rate plus capacity must equal state width');
  if (family?.primitive_type === 'xof' ? s.output_bits !== null : !Number.isInteger(s.output_bits)) errors.push('fixed hash output and caller-selected XOF length must remain distinct');
  return errors;
}

function spongeTargetErrors(result, variant) {
  if (!variant) return [];
  const s = variant.sponge, e = result.experiment?.construction;
  if (!s) return e?.type === 'sponge_function' ? ['sponge experiment requires a sponge target, not its permutation or a block cipher'] : [];
  if (e?.type !== 'sponge_function') return ['sponge target requires its explicit experiment'];
  const errors = [];
  if (result.setting.key_model !== 'unkeyed') errors.push('sponge hash analysis is unkeyed');
  if (e.name !== s.name || String(e.definition).replace(/\s+/g, '') !== s.definition.replace(/\s+/g, '')) errors.push('sponge experiment does not match the registered function and suffix');
  if (s.output_bits !== null && e.output_bits !== s.output_bits) errors.push('fixed hash output width mismatch');
  if (s.output_bits === null) {
    const length = result.experiment.parameters?.find(p => p.name === 'd');
    if (!length || length.value !== e.output_bits || !Number.isInteger(length.value) || length.value <= 0) errors.push('XOF experiment must bind its exact positive output length d');
  }
  if (result.experiment.output.scope !== 'full') errors.push('hash preimage/collision requires its complete requested digest');
  return errors;
}

module.exports = {spongeVariantErrors, spongeTargetErrors};
