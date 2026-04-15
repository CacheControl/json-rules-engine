'use strict'

import Engine from '../src/engine'
import OperatorMap from '../src/operator-map'

describe('Engine.evaluate() - static lightweight evaluation', () => {
  describe('basic condition evaluation', () => {
    it('evaluates a simple "all" condition as true', async () => {
      const conditions = {
        all: [
          { fact: 'age', operator: 'greaterThanInclusive', value: 18 },
          { fact: 'status', operator: 'equal', value: 'active' }
        ]
      }
      const facts = { age: 25, status: 'active' }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(1)
      expect(result.results[0].result).to.equal(true)
      expect(result.failureResults).to.have.lengthOf(0)
      expect(result.events).to.have.lengthOf(1)
      expect(result.failureEvents).to.have.lengthOf(0)
    })

    it('evaluates a simple "all" condition as false', async () => {
      const conditions = {
        all: [
          { fact: 'age', operator: 'greaterThanInclusive', value: 18 },
          { fact: 'status', operator: 'equal', value: 'active' }
        ]
      }
      const facts = { age: 16, status: 'active' }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(0)
      expect(result.failureResults).to.have.lengthOf(1)
      expect(result.failureResults[0].result).to.equal(false)
      expect(result.events).to.have.lengthOf(0)
      expect(result.failureEvents).to.have.lengthOf(1)
    })

    it('evaluates a simple "any" condition as true', async () => {
      const conditions = {
        any: [
          { fact: 'role', operator: 'equal', value: 'admin' },
          { fact: 'role', operator: 'equal', value: 'moderator' }
        ]
      }
      const facts = { role: 'moderator' }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(1)
      expect(result.results[0].result).to.equal(true)
    })

    it('evaluates a simple "any" condition as false', async () => {
      const conditions = {
        any: [
          { fact: 'role', operator: 'equal', value: 'admin' },
          { fact: 'role', operator: 'equal', value: 'moderator' }
        ]
      }
      const facts = { role: 'user' }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.failureResults).to.have.lengthOf(1)
      expect(result.failureResults[0].result).to.equal(false)
    })

    it('evaluates a "not" condition as true', async () => {
      const conditions = {
        not: { fact: 'banned', operator: 'equal', value: true }
      }
      const facts = { banned: false }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(1)
      expect(result.results[0].result).to.equal(true)
    })

    it('evaluates a "not" condition as false', async () => {
      const conditions = {
        not: { fact: 'banned', operator: 'equal', value: true }
      }
      const facts = { banned: true }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.failureResults).to.have.lengthOf(1)
    })
  })

  describe('nested conditions', () => {
    it('evaluates nested all/any conditions', async () => {
      const conditions = {
        all: [
          { fact: 'age', operator: 'greaterThanInclusive', value: 18 },
          {
            any: [
              { fact: 'role', operator: 'equal', value: 'admin' },
              { fact: 'verified', operator: 'equal', value: true }
            ]
          }
        ]
      }
      const facts = { age: 25, role: 'user', verified: true }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(1)
      expect(result.results[0].result).to.equal(true)
    })

    it('evaluates deeply nested conditions', async () => {
      const conditions = {
        any: [
          {
            all: [
              { fact: 'tier', operator: 'equal', value: 'premium' },
              { fact: 'balance', operator: 'greaterThan', value: 100 }
            ]
          },
          {
            all: [
              { fact: 'tier', operator: 'equal', value: 'basic' },
              { fact: 'balance', operator: 'greaterThan', value: 1000 }
            ]
          }
        ]
      }
      const facts = { tier: 'basic', balance: 1500 }
      const result = await Engine.evaluate(conditions, facts)
      expect(result.results).to.have.lengthOf(1)
      expect(result.results[0].result).to.equal(true)
    })
  })

  describe('all default operators', () => {
    it('supports equal', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'equal', value: 5 }] },
        { x: 5 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports notEqual', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'notEqual', value: 5 }] },
        { x: 3 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports in', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'in', value: [1, 2, 3] }] },
        { x: 2 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports notIn', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'notIn', value: [1, 2, 3] }] },
        { x: 5 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports contains', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'contains', value: 3 }] },
        { x: [1, 2, 3] }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports doesNotContain', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'doesNotContain', value: 5 }] },
        { x: [1, 2, 3] }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports lessThan', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'lessThan', value: 10 }] },
        { x: 5 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports greaterThan', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'greaterThan', value: 10 }] },
        { x: 15 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports lessThanInclusive', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'lessThanInclusive', value: 10 }] },
        { x: 10 }
      )
      expect(result.results).to.have.lengthOf(1)
    })

    it('supports greaterThanInclusive', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'greaterThanInclusive', value: 10 }] },
        { x: 10 }
      )
      expect(result.results).to.have.lengthOf(1)
    })
  })

  describe('options', () => {
    it('supports allowUndefinedFacts', async () => {
      const conditions = {
        all: [{ fact: 'missing', operator: 'equal', value: undefined }]
      }
      const result = await Engine.evaluate(conditions, {}, { allowUndefinedFacts: true })
      expect(result.results).to.have.lengthOf(1)
    })

    it('rejects undefined facts by default', async () => {
      const conditions = {
        all: [{ fact: 'missing', operator: 'equal', value: 5 }]
      }
      try {
        await Engine.evaluate(conditions, {})
        expect.fail('should have thrown')
      } catch (e) {
        expect(e.message).to.include('Undefined fact')
      }
    })

    it('supports custom operatorMap', async () => {
      const customMap = new OperatorMap({ parent: OperatorMap.shared() })
      customMap.addOperator('startsWith', (a, b) => a.startsWith(b))
      const conditions = {
        all: [{ fact: 'name', operator: 'startsWith', value: 'Jo' }]
      }
      const result = await Engine.evaluate(conditions, { name: 'John' }, { operatorMap: customMap })
      expect(result.results).to.have.lengthOf(1)
    })
  })

  describe('return value structure', () => {
    it('returns results, failureResults, events, and failureEvents', async () => {
      const conditions = {
        all: [{ fact: 'x', operator: 'equal', value: 1 }]
      }
      const result = await Engine.evaluate(conditions, { x: 1 })
      expect(result).to.have.property('results')
      expect(result).to.have.property('failureResults')
      expect(result).to.have.property('events')
      expect(result).to.have.property('failureEvents')
    })

    it('returns event with type "evaluate"', async () => {
      const result = await Engine.evaluate(
        { all: [{ fact: 'x', operator: 'equal', value: 1 }] },
        { x: 1 }
      )
      expect(result.events[0].type).to.equal('evaluate')
    })
  })

  describe('shared operator registry', () => {
    it('OperatorMap.shared() returns the same instance', () => {
      const a = OperatorMap.shared()
      const b = OperatorMap.shared()
      expect(a).to.equal(b)
    })

    it('shared instance contains all default operators', () => {
      const shared = OperatorMap.shared()
      expect(shared.get('equal')).to.not.be.null()
      expect(shared.get('notEqual')).to.not.be.null()
      expect(shared.get('greaterThan')).to.not.be.null()
      expect(shared.get('lessThan')).to.not.be.null()
      expect(shared.get('in')).to.not.be.null()
      expect(shared.get('notIn')).to.not.be.null()
      expect(shared.get('contains')).to.not.be.null()
      expect(shared.get('doesNotContain')).to.not.be.null()
    })

    it('shared instance contains all default decorators', () => {
      const shared = OperatorMap.shared()
      expect(shared.get('someFact:equal')).to.not.be.null()
      expect(shared.get('everyFact:equal')).to.not.be.null()
      expect(shared.get('not:equal')).to.not.be.null()
      expect(shared.get('swap:equal')).to.not.be.null()
    })

    it('Engine instances inherit shared operators without cloning', () => {
      const engine = new Engine()
      // Engine operators should have the shared instance as parent
      expect(engine.operators.parent).to.equal(OperatorMap.shared())
      // Engine can still resolve default operators through the parent chain
      expect(engine.operators.get('equal')).to.not.be.null()
      expect(engine.operators.get('greaterThan')).to.not.be.null()
    })

    it('Engine instances can add custom operators without affecting shared', () => {
      const engine = new Engine()
      engine.addOperator('custom', (a, b) => a === b)
      expect(engine.operators.get('custom')).to.not.be.null()
      // shared should not have the custom operator
      const shared = OperatorMap.shared()
      expect(shared.get('custom')).to.be.null()
    })
  })

  describe('empty condition arrays', () => {
    it('evaluates empty "all" as true', async () => {
      const result = await Engine.evaluate({ all: [] }, {})
      expect(result.results).to.have.lengthOf(1)
    })

    it('evaluates empty "any" as false', async () => {
      const result = await Engine.evaluate({ any: [] }, {})
      expect(result.failureResults).to.have.lengthOf(1)
    })
  })
})
