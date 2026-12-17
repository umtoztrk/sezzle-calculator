package calc

import (
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	negZero := math.Copysign(0, -1)
	for _, tc := range []struct {
		name, op   string
		a, b, want float64
		err        error
	}{
		{"decimal sum", "add", -1.5, 2, .5, nil},
		{"binary rounding", "add", .1, .2, .30000000000000004, nil},
		{"addition overflow", "add", math.MaxFloat64, math.MaxFloat64, 0, ErrRange},
		{"negative difference", "subtract", 1, 3, -2, nil},
		{"negative product", "multiply", -3, 4, -12, nil},
		{"normalize negative zero", "multiply", -2, 0, 0, nil},
		{"largest finite product", "multiply", math.MaxFloat64, 1, math.MaxFloat64, nil},
		{"product overflow", "multiply", math.MaxFloat64, 2, 0, ErrRange},
		{"underflow", "multiply", -1e-300, 1e-100, 0, nil},
		{"exact quotient", "divide", 10, 4, 2.5, nil},
		{"one third", "divide", 1, 3, 1.0 / 3, nil},
		{"zero divisor", "divide", 1, 0, 0, ErrZero},
		{"both zero", "divide", 0, 0, 0, ErrZero},
		{"negative zero divisor", "divide", 1, negZero, 0, ErrZero},
		{"negative exponent", "power", 2, -2, .25, nil},
		{"zero to zero", "power", 0, 0, 1, nil},
		{"zero reciprocal", "power", 0, -1, 0, ErrZero},
		{"negative zero reciprocal", "power", negZero, -1, 0, ErrZero},
		{"negative base odd", "power", -2, 3, -8, nil},
		{"negative base even", "power", -2, 4, 16, nil},
		{"negative base reciprocal", "power", -2, -3, -.125, nil},
		{"negative base fractional", "power", -2, .5, 0, ErrDomain},
		{"fractional exponent", "power", 9, .5, 3, nil},
		{"power overflow", "power", 10, 400, 0, ErrRange},
		{"square root", "sqrt", 9, 0, 3, nil},
		{"zero root", "sqrt", 0, 0, 0, nil},
		{"negative zero root", "sqrt", negZero, 0, 0, nil},
		{"negative root", "sqrt", -1, 0, 0, ErrDomain},
		{"quarter", "percentage", 25, 80, 20, nil},
		{"negative percent", "percentage", -50, 10, -5, nil},
		{"large rate", "percentage", 1e308, 100, 1e308, nil},
		{"large base", "percentage", 100, 1e308, 1e308, nil},
		{"percentage overflow", "percentage", 1e308, 1e308, 0, ErrRange},
		{"unknown operation", "other", 1, 1, 0, ErrOperation},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := Calculate(tc.op, tc.a, tc.b)
			if got != tc.want || err != tc.err || (got == 0 && math.Signbit(got)) {
				t.Fatalf("got %v, %v; want %v, %v", got, err, tc.want, tc.err)
			}
		})
	}
}
