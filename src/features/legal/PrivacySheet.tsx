import { View } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { Txt } from '@/components/ui';
import { colors } from '@/theme';

import policy from './privacy-policy.json';

/** Política de privacidad dentro de la app. El texto vive en `privacy-policy.json`, igual que la página pública. */
export function PrivacySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet visible={visible} title={policy.title} onClose={onClose}>
      <Txt s={13} c={colors.text.onLightSecondary}>
        Actualizada el {policy.updated}
      </Txt>
      <Txt s={15} lh={1.45} c={colors.text.onLightSecondary}>
        {policy.intro}
      </Txt>
      {policy.sections.map((section) => (
        <View key={section.heading} style={{ gap: 6 }}>
          <Txt accessibilityRole="header" w={700} s={16}>
            {section.heading}
          </Txt>
          {section.paragraphs.map((text) => (
            <Txt key={text} s={15} lh={1.45} c={colors.text.onLightSecondary}>
              {text}
            </Txt>
          ))}
        </View>
      ))}
      <Txt s={15} lh={1.45} w={600}>
        Contacto: {policy.contactEmail}
      </Txt>
    </BottomSheet>
  );
}
