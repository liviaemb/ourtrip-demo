import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatMinor, parseMinor } from '../src/services/monetary-input.ts'

test('parses decimal and Brazilian grouping directly into exact minor units', () => {
  for (const [input, minor] of [
    ['15,5', 1550], ['15.50', 1550], ['0.29', 29], ['1.000,50', 100050],
    [' 1.000,5 ', 100050], ['1.000.000', 100000000], ['10.000.000.000,00', 1000000000000],
    ['0', 0], ['0,00', 0], ['0.00', 0],
  ]) assert.equal(parseMinor(input), minor, input)
})

test('rejects ambiguity, invalid grouping, precision and amounts outside the limits', () => {
  for (const invalid of [
    null, '', '1.000', '1,000', '1,000.50', '01.000,50', '1000.000,50', '1.00.000,50',
    '0,001', '0.123', '12,', '12.', '1 000,50', 'R$ 15,50', '+15,50', '-0,00', '1e3',
    '10.000.000.000,01', '9999999999999999999999999999999',
  ]) assert.equal(parseMinor(invalid), null, String(invalid))
  assert.equal(parseMinor('15,50', 1550), 1550)
  assert.equal(parseMinor('15,51', 1550), null)
})

test('formats stored amounts for HTML number fields with two decimal places and round-trips the limit', () => {
  for (const [minor, input] of [[0, '0.00'], [29, '0.29'], [1550, '15.50'], [100050, '1000.50'],
    [1000000000000, '10000000000.00']]) {
    assert.equal(formatMinor(minor), input)
    assert.equal(parseMinor(input), minor)
  }
})
