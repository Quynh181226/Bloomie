import { Image } from 'react-native';
import { SvgXml } from 'react-native-svg';

import art from '@/mocks/shop-art.json';

import { recolor } from '../rules';
import type { Product } from '../types';

/** Màu gốc của từng hình, để đổi sang màu khách chọn. Hình không có tên ở đây thì giữ nguyên màu. */
const BASE: Record<string, string> = {
  satinDress: '#B5525C', handbag: '#B5525C', sneakers: '#8FBFE3', trenchCoat: '#E3BF97', shorts: '#E9D8C2',
  ballet: '#5E6684', shirt: '#FFFFFF', tshirt: '#F9DEDE', trousers: '#C8B8A6', blazer: '#8C97A8',
  floralDress: '#F9DEDE', jeans: '#7F9CC0', pleatedSkirt: '#C9B6DD', blouse: '#F2D9BC', shirtDress: '#E4E6EE',
  cardigan: '#9DB8A5', halfMoonBag: '#9DB8A5', earrings: '#8FBFE3', heels: '#D9A58A', strawHat: '#E9C9A0',
  necklace: '#B5525C', sunglasses: '#B98B66', wallet: '#F0AFC6', scarf: '#8FBFE3', watch: '#B98B66',
  sandals: '#B98B66', tote: '#E3BF97', lipstick: '#B5525C', blush: '#E79AAE', nailPolish: '#E08E6D', aSkirt: '#B98B66',
};

/** Ảnh đại diện của món, chưa có ảnh thì dùng hình minh họa. Phủ kín khung chứa, khung cần tỉ lệ 236 x 283. */
export function Art({ product, color = product?.startColor ?? 0 }: { product?: Pick<Product, 'art' | 'colors' | 'photos' | 'startColor'>; color?: number }) {
  if (product?.photos?.length) return <Image aria-hidden source={{ uri: product.photos[0] }} resizeMode="contain" style={{ width: '100%', height: '100%' }} />;
  const picture = art[product?.art as keyof typeof art];
  if (!product || !picture) return null;
  const base = BASE[product.art];
  const chosen = product.colors[color];
  const body = base && chosen ? recolor(picture, base, chosen) : picture;
  return (
    <SvgXml
      aria-hidden
      width="100%"
      height="100%"
      xml={`<svg viewBox="0 0 236 283" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`}
    />
  );
}
