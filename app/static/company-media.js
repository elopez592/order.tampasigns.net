const signMockups = {
  'Illuminated House and Building Numbers': {image:'/static/products/illuminated-house-and-building-numbers.webp', alt:'Mockup of illuminated 3642 address numbers on a dark plaque beside a stucco entry'},
  '3D Printed Desk Logo Sign': {image:'/static/products/3d-printed-desk-logo-sign.webp', alt:'Two-color BAY desk logo with raised teal faces on an ivory printed stand'},
  'Raised 3D Logo Wall Sign': {image:'/static/products/raised-3d-logo-wall-sign.webp', alt:'Raised charcoal FERN letters and leaf emblem on an indoor reception wall'},
  'Illuminated 3D Logo Sign': {image:'/static/products/illuminated-3d-logo-sign.webp', alt:'Illuminated LUNA logo with a glowing face and black printed enclosure on an indoor wall'}
};

export const companyProductImage = (media, product) =>
  media?.products ? media.products[product?.name] || null : signMockups[product?.name] || null;
export const companyProjects = (media, custom, platformProjects) => custom ? media?.projects || [] : platformProjects;
