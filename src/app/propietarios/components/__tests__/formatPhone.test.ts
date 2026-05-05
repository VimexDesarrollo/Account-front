import { describe, it, expect } from 'vitest'
import { formatPhone } from '../../utils'

describe('formatPhone', () => {
  // US / Canada con código de país
  it('normaliza US/Canadá con código 1 y espacios', () => {
    expect(formatPhone('1 (416) 999-5439')).toBe('+1 (416) 999-5439')
  })
  it('normaliza US con dígitos separados irregularmente', () => {
    expect(formatPhone('1 801 815 09 00')).toBe('+1 (801) 815-0900')
  })
  it('normaliza US con grupos de dígitos extra', () => {
    expect(formatPhone('1 360 510 38 99')).toBe('+1 (360) 510-3899')
  })
  it('normaliza Canadá con código 1', () => {
    expect(formatPhone('1 604 366 5053')).toBe('+1 (604) 366-5053')
  })
  it('normaliza cuando ya tiene +1 con formato limpio', () => {
    expect(formatPhone('+1 (206) 276-7601')).toBe('+1 (206) 276-7601')
  })

  // 10 dígitos sin código de país
  it('normaliza 10 dígitos con espacios', () => {
    expect(formatPhone('984 233 1698')).toBe('(984) 233-1698')
  })
  it('normaliza 10 dígitos sin separadores', () => {
    expect(formatPhone('6198740203')).toBe('(619) 874-0203')
  })
  it('normaliza 10 dígitos con guión', () => {
    expect(formatPhone('864477-9857')).toBe('(864) 477-9857')
  })
  it('normaliza 10 dígitos con paréntesis y espacios', () => {
    expect(formatPhone('(415) 412 4672')).toBe('(415) 412-4672')
  })
  it('normaliza 10 dígitos con paréntesis incompleto al inicio', () => {
    expect(formatPhone('330) 421-6634')).toBe('(330) 421-6634')
  })
  it('normaliza 10 dígitos CDMX (55 + 8 dígitos)', () => {
    expect(formatPhone('55 5401 8668')).toBe('(555) 401-8668')
  })

  // Internacionales
  it('normaliza Polonia (+48, 11 dígitos)', () => {
    expect(formatPhone('48 660 519 550')).toBe('+48 660 519 550')
  })
  it('normaliza Colombia (+57, 12 dígitos)', () => {
    expect(formatPhone('57 313 676 3057')).toBe('+57 313 676 3057')
  })
  it('normaliza Rusia (+7, 11 dígitos)', () => {
    expect(formatPhone('79162580983')).toBe('+7 (916) 258-0983')
  })

  // E.164 ya normalizado por el backend
  it('muestra E.164 de México correctamente', () => {
    expect(formatPhone('+529840000000')).toBe('+52 984 000 0000')
  })
  it('muestra E.164 de US correctamente', () => {
    expect(formatPhone('+14169995439')).toBe('+1 (416) 999-5439')
  })
  it('muestra E.164 de Polonia correctamente', () => {
    expect(formatPhone('+48660519550')).toBe('+48 660 519 550')
  })

  // Malformados — se devuelven sin cambios
  it('deja intacto un número con solo 9 dígitos', () => {
    expect(formatPhone('817 371-778')).toBe('817 371-778')
  })

  // Edge cases
  it('retorna cadena vacía para input vacío', () => {
    expect(formatPhone('')).toBe('')
  })
  it('retorna cadena vacía para espacios en blanco', () => {
    expect(formatPhone('   ')).toBe('')
  })
})
