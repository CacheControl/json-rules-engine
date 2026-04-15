'use strict'

import OperatorDecorator from './operator-decorator'

const OperatorDecorators = Object.freeze([
  new OperatorDecorator('someFact', (factValue, jsonValue, next) => factValue.some(fv => next(fv, jsonValue)), Array.isArray),
  new OperatorDecorator('someValue', (factValue, jsonValue, next) => jsonValue.some(jv => next(factValue, jv))),
  new OperatorDecorator('everyFact', (factValue, jsonValue, next) => factValue.every(fv => next(fv, jsonValue)), Array.isArray),
  new OperatorDecorator('everyValue', (factValue, jsonValue, next) => jsonValue.every(jv => next(factValue, jv))),
  new OperatorDecorator('swap', (factValue, jsonValue, next) => next(jsonValue, factValue)),
  new OperatorDecorator('not', (factValue, jsonValue, next) => !next(factValue, jsonValue))
])

export default OperatorDecorators
