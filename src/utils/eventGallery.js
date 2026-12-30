// Automatically discovers real event and campus photographs placed in:
//   src/assets/images/bvm/
//   src/assets/images/garba/
//   src/assets/images/gslr/

const bvmModules = import.meta.glob(
  '../assets/images/bvm/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' }
);

const garbaModules = import.meta.glob(
  '../assets/images/garba/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' }
);

const gslrModules = import.meta.glob(
  '../assets/images/gslr/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' }
);

const REGISTRY = {
  bvm: Object.values(bvmModules),
  garba: Object.values(garbaModules),
  gslr: Object.values(gslrModules),
};

export function getEventPhotos(eventId) {
  return REGISTRY[eventId] || [];
}
