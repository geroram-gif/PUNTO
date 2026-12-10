import { render, screen } from '@testing-library/react-native';

import { Txt } from '../ui/Txt';

it('reserva altura para los números grandes de Sora aunque pidan un interlineado apretado', async () => {
  await render(
    <Txt d w={800} s={100} lh={0.85}>
      100%
    </Txt>,
  );
  expect(screen.getByText('100%')).toHaveStyle({ fontSize: 100, lineHeight: 108 });
});

it('respeta un interlineado mayor en Sora y el interlineado pedido en Inter', async () => {
  await render(
    <>
      <Txt d s={20} lh={1.15}>
        Sora
      </Txt>
      <Txt s={20} lh={1}>
        Inter
      </Txt>
    </>,
  );
  expect(screen.getByText('Sora')).toHaveStyle({ lineHeight: 23 });
  expect(screen.getByText('Inter')).toHaveStyle({ lineHeight: 20 });
});
