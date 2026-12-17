package calc

import (
	"errors"
	"math"
)

var (
	ErrOperation = errors.New("unknown operation")
	ErrZero      = errors.New("division by zero")
	ErrDomain    = errors.New("no real result")
	ErrRange     = errors.New("result out of range")
)

// Calculate expects finite operands. Sqrt ignores b.
func Calculate(operation string, a, b float64) (float64, error) {
	var result float64
	switch operation {
	case "add":
		result = a + b
	case "subtract":
		result = a - b
	case "multiply":
		result = a * b
	case "divide":
		if b == 0 {
			return 0, ErrZero
		}
		result = a / b
	case "sqrt":
		result = math.Sqrt(a)
	case "power":
		if a == 0 && b < 0 {
			return 0, ErrZero
		}
		if a < 0 && math.Trunc(b) != b {
			return 0, ErrDomain
		}
		result = math.Pow(a, b)
	case "percentage":
		// Scale the larger magnitude first to avoid unnecessary overflow or underflow.
		if math.Abs(a) < math.Abs(b) {
			a, b = b, a
		}
		result = (a / 100) * b
	default:
		return 0, ErrOperation
	}
	if math.IsNaN(result) {
		return 0, ErrDomain
	}
	if math.IsInf(result, 0) {
		return 0, ErrRange
	}
	if result == 0 {
		return 0, nil
	}
	return result, nil
}
