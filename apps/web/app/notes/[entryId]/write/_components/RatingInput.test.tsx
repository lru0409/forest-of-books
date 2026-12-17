import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RatingInput } from './RatingInput';

// 별 5개가 너비 100px를 차지한다고 가정한다 (별 하나당 20px)
const SLIDER_WIDTH = 100;

function renderRatingInput(rating: number | null) {
  const onChange = vi.fn();
  render(<RatingInput rating={rating} onChange={onChange} />);
  const slider = screen.getByRole('slider', { name: '평점' });
  slider.getBoundingClientRect = () =>
    ({
      left: 0,
      width: SLIDER_WIDTH,
      top: 0,
      height: 20,
      right: SLIDER_WIDTH,
      bottom: 20,
    }) as DOMRect;
  return { onChange, slider };
}

function pointer(type: 'pointermove' | 'pointerup', clientX: number) {
  document.dispatchEvent(new MouseEvent(type, { clientX }));
}

function click(slider: HTMLElement, clientX: number) {
  fireEvent.pointerDown(slider, { clientX });
  pointer('pointerup', clientX);
}

function drag(slider: HTMLElement, fromX: number, toX: number) {
  fireEvent.pointerDown(slider, { clientX: fromX });
  pointer('pointermove', toX);
  pointer('pointerup', toX);
}

describe('RatingInput', () => {
  it('별을 클릭하면 정수 별점을 준다', () => {
    const { onChange, slider } = renderRatingInput(null);

    click(slider, 58);

    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('드래그하면 0.5점 단위 별점을 준다', () => {
    const { onChange, slider } = renderRatingInput(null);

    drag(slider, 10, 70);

    expect(onChange).toHaveBeenCalledWith(3.5);
  });

  it('지금 별점과 같은 별을 다시 클릭하면 별점을 지운다', () => {
    const { onChange, slider } = renderRatingInput(3);

    click(slider, 58);

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('맨 왼쪽까지 드래그하면 별점을 지운다', () => {
    const { onChange, slider } = renderRatingInput(3);

    drag(slider, 58, 0);

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('방향키로 0.5점씩 조절한다', () => {
    const { onChange, slider } = renderRatingInput(3);

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });

    expect(onChange).toHaveBeenNthCalledWith(1, 3.5);
    expect(onChange).toHaveBeenNthCalledWith(2, 2.5);
  });

  it('0.5점에서 왼쪽 방향키를 누르면 별점을 지운다', () => {
    const { onChange, slider } = renderRatingInput(0.5);

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it.each(['Backspace', 'Delete'])('%s 키를 누르면 별점을 지운다', (key) => {
    const { onChange, slider } = renderRatingInput(4);

    fireEvent.keyDown(slider, { key });

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('지우기 버튼을 누르면 별점을 지운다', () => {
    const { onChange } = renderRatingInput(4);

    fireEvent.click(screen.getByRole('button', { name: '지우기' }));

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('별점이 없으면 지우기 버튼을 보여주지 않는다', () => {
    renderRatingInput(null);

    expect(screen.queryByRole('button', { name: '지우기' })).not.toBeInTheDocument();
  });
});
