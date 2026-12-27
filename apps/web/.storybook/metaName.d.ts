import type { Args, Renderer } from "storybook/internal/csf";

declare module "storybook/internal/csf" {
  // TODO: Guide（MDX）の <Meta> の props の型に name が入ったら消す。
  // props の型は export されていないので、元の BaseAnnotations に足す。ふつうのストーリーの meta にも効く
  interface BaseAnnotations<TRenderer extends Renderer = Renderer, TArgs = Args> {
    name?: string;
  }
}
