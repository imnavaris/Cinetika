import test from 'node:test';
import assert from 'node:assert';
import { compile, funcs, ops, vars, exprCache } from '../src/expresiones.js';
test('precedence 1+2*3=7', () => {
  assert.equal(compile('1+2*3')({}), 7);
});
test('unarios', () => {
  assert.equal(compile('-3')({}), -3);
  assert.equal(compile('-(2+3)')({}), -5);
  assert.equal(compile('!(0)')({}), 1);
  assert.equal(compile('!5')({}), 0);
});
test('ternario', () => {
  assert.equal(compile('1?2:3')({}), 2);
  assert.equal(compile('0?2:3')({}), 3);
});
test('funciones', () => {
  assert.equal(compile('sin(0)')({}), 0);
  assert.equal(compile('max(1,2)')({}), 2);
  assert.equal(compile('max()')({}), 0);
  assert.equal(compile('min()')({}), 0);
  assert.equal(compile('clamp(5,0,10)')({}), 5);
  assert.equal(compile('mod(7,3)')({}), 1);
  assert.equal(compile('fract(1.5)')({}), 0.5);
});
test('errores con posicion', () => {
  assert.throws(() => compile('1+'), /columna/);
  assert.throws(() => compile('foo('), /no reconocido/);
  assert.throws(() => compile(')'), /no reconocido|columna/);
});
test('cache 512', () => {
  for (let i = 0; i < 600; i++) compile('1+' + i);
  assert.ok(exprCache.size <= 513);
  assert.ok(exprCache.size > 0);
});
test('vars', () => {
  assert.equal(compile('i')({ i: 5 }), 5);
  assert.equal(compile('u')({ u: 0.5 }), 0.5);
  assert.equal(compile('row')({ row: 2 }), 2);
  assert.throws(() => compile('zzz'), /no reconocido/);
});
test('ops y funcs expuestos', () => {
  assert.equal(typeof ops['+'], 'function');
  assert.equal(typeof funcs.sin, 'function');
  assert.ok(Array.isArray(vars) && vars.includes('u'));
});
test('precedencia ^ derecha: 2^3^2 = 512', () => {
  assert.equal(compile('2^3^2')({}), 512);
  assert.equal(compile('2^3')({}), 8);
});
test('ops evaluados via compile', () => {
  assert.equal(compile('3<4')({}), 1);
  assert.equal(compile('3>4')({}), 0);
  assert.equal(compile('1==1')({}), 1);
  assert.equal(compile('1!=1')({}), 0);
  assert.equal(compile('2<=2')({}), 1);
  assert.equal(compile('2>=3')({}), 0);
  assert.equal(compile('3||0')({}), 3);
  assert.equal(compile('0&&5')({}), 0);
  assert.equal(compile('7/2')({}), 3.5);
  assert.equal(compile('5%3')({}), 2);
});
test('ops directamente', () => {
  assert.equal(ops['+'](3, 4), 7);
  assert.equal(ops['-'](3, 4), -1);
  assert.equal(ops['*'](3, 4), 12);
  assert.equal(ops['/'](3, 2), 1.5);
  assert.equal(ops['%'](5, 3), 2);
  assert.equal(ops['^'](2, 10), 1024);
  assert.equal(ops['||'](0, 7), 7);
  assert.equal(ops['&&'](3, 0), 0);
});
test('numeros: notacion cientifica y punto inicial', () => {
  assert.equal(compile('1e3')({}), 1000);
  assert.equal(compile('.5')({}), 0.5);
  assert.equal(compile('2e-1')({}), 0.2);
});
test('parentesis anidados', () => {
  assert.equal(compile('((1+2))*3')({}), 9);
  assert.equal(compile('-(1-3)')({}), 2);
});
test('invLerp guard division-cero', () => {
  assert.equal(funcs.invLerp(1, 1, 5), 4);
});
