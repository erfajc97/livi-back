import {
  baseEmailLayout,
  ctaButton,
  escapeHtml,
  paragraph,
} from './base-layout';

/**
 * Cupón de bienvenida al suscribirse (pop-up del 10 %). El código es de un
 * solo uso y vence; el porcentaje y la vigencia vienen del admin.
 */
export function getWelcomeCouponEmailHtml(
  code: string,
  percent: number,
  expiresLabel: string,
  shopUrl: string,
): string {
  const body = `
    ${paragraph('Gracias por unirte a LIVI. Este es tu regalo de bienvenida:')}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border:1px solid #E4DED3;background:#F7F5F0;">
      <tr>
        <td align="center" style="padding:26px 20px;">
          <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:34px;color:#4D0E12;">${percent}% de descuento</p>
          <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:13px;color:#6E645C;">en tu primera compra</p>
          <p style="margin:0;font-family:'Courier New',monospace;font-size:22px;letter-spacing:4px;color:#231815;">${escapeHtml(code)}</p>
        </td>
      </tr>
    </table>
    ${paragraph(`Escribe el código al finalizar tu compra. Válido hasta el ${escapeHtml(expiresLabel)} y de un solo uso.`)}
    ${ctaButton('Ir a la tienda', shopUrl)}
  `;
  return baseEmailLayout('Tu cupón de bienvenida', body);
}
