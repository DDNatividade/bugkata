/** Reglas de arquitectura hexagonal. Si una falla, el commit no entra. */
module.exports = {
  forbidden: [
    { name: 'core-no-depende-de-fuera', severity: 'error',
      comment: 'El núcleo (dominio, puertos, casos de uso) no conoce adaptadores ni aplicaciones.',
      from: { path: '^packages/core/src' }, to: { path: '^(packages/adapters|apps)/' } },
    { name: 'core-sin-io', severity: 'error',
      comment: 'El núcleo no hace E/S: nada de fs, child_process, red ni http. Eso va en adaptadores.',
      from: { path: '^packages/core/src' },
      to: { dependencyTypes: ['core'], path: '^(node:)?(fs|fs/promises|child_process|net|http|https|os)$' } },
    { name: 'dominio-puro', severity: 'error',
      comment: 'El dominio solo depende de sí mismo (y de zod para validar).',
      from: { path: '^packages/core/src/domain' },
      to: { pathNot: '^packages/core/src/domain|node_modules/zod' } },
    { name: 'adaptadores-no-dependen-de-apps', severity: 'error',
      from: { path: '^packages/adapters/src' }, to: { path: '^apps/' } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
    { name: 'tests-no-en-produccion', severity: 'error',
      from: { pathNot: '/test/' }, to: { path: '/test/' } }
  ],
  options: { doNotFollow: { path: 'node_modules' }, moduleSystems: ['es6'] }
};
