import type { Product } from '@/lib/site/showcase';
import { screens } from './screens';
import { vars } from './vars';

/** A drawn product window. The bar carries the product name, never a web address. */
export default function ProductFrame({ product }: { product: Product }) {
  const screen = screens[product.slug];
  if (!screen) return null;
  const Body = screen.body;

  return (
    <div className="frame" style={vars({ '--h': product.hue })} aria-hidden="true" data-nosnippet="">
      <div className="bar">
        <i />
        <i />
        <i />
        <span>{product.name}</span>
        <em>illustrative screen</em>
      </div>
      <div className="shell">
        <div className="rail">
          <b>{product.name[0]}</b>
          <i className="on" />
          <i />
          <i />
          <i />
          <u />
        </div>
        <div className="main">
          <div className="hd">
            <b>{screen.title}</b>
            <span className="ch on">{screen.status}</span>
          </div>
          <div className="body">
            <Body />
          </div>
        </div>
      </div>
    </div>
  );
}
