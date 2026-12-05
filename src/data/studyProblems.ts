import type { Problem } from './types'

// Method-specific exercises checked by the standard content gate.
export const studyProblems: Problem[] = [
  {
    "id": "integral-study-log-2",
    "slug": "integral-study-log-2",
    "topic": "integral",
    "difficulty": "Medium",
    "title": "The logarithm hiding in a fraction",
    "prompt": "Find an antiderivative of the expression.",
    "source": "2*x/(2+x^2)",
    "expected": "ln(2+x^2)",
    "answerLabel": "An antiderivative",
    "tags": [
      "logarithmic substitution"
    ],
    "technique": "Logarithmic substitution",
    "hints": [
      "Use u = 2+x^2; its derivative is 2x.",
      "The integrand is u′/u, whose primitive is ln(u).",
      "Differentiate ln(u) using the chain rule. Add an arbitrary constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Use u = 2+x^2; its derivative is 2x.",
        "expression": "2+x^2",
        "verification": {
          "kind": "derivative",
          "source": "2+x^2",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The integrand is u′/u, whose primitive is ln(u).",
        "expression": "ln(2+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(2+x^2)",
          "integrand": "2*x/(2+x^2)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate ln(u) using the chain rule. Add an arbitrary constant.",
        "expression": "ln(2+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(2+x^2)",
          "integrand": "2*x/(2+x^2)"
        }
      }
    ],
    "family": "study-log-2"
  },
  {
    "id": "integral-study-parts-2",
    "slug": "integral-study-parts-2",
    "topic": "integral",
    "difficulty": "Hard",
    "title": "A scaled oscillation",
    "prompt": "Find an antiderivative of the expression.",
    "source": "x*cos(2*x)",
    "expected": "x*sin(2*x)/2+cos(2*x)/4",
    "answerLabel": "An antiderivative",
    "tags": [
      "integration by parts"
    ],
    "technique": "Integration by parts",
    "hints": [
      "Choose u = x and dv = cos(2x) dx.",
      "Integrate the cosine, then subtract the integral of sin(2x)/2.",
      "Differentiate both terms: the sine terms cancel."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Choose u = x and dv = cos(2x) dx.",
        "expression": "sin(2*x)/2",
        "verification": {
          "kind": "primitive",
          "candidate": "sin(2*x)/2",
          "integrand": "cos(2*x)"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Integrate the cosine, then subtract the integral of sin(2x)/2.",
        "expression": "x*sin(2*x)/2+cos(2*x)/4",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(2*x)/2+cos(2*x)/4",
          "integrand": "x*cos(2*x)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate both terms: the sine terms cancel.",
        "expression": "x*sin(2*x)/2+cos(2*x)/4",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(2*x)/2+cos(2*x)/4",
          "integrand": "x*cos(2*x)"
        }
      }
    ],
    "family": "study-parts-2"
  },
  {
    "id": "derivative-study-nested-2",
    "slug": "derivative-study-nested-2",
    "topic": "derivative",
    "difficulty": "Medium",
    "title": "A square inside a square",
    "prompt": "Differentiate with respect to x.",
    "source": "(2+x^2)^2",
    "expected": "4*x*(2+x^2)",
    "answerLabel": "The derivative",
    "tags": [
      "chain rule"
    ],
    "technique": "Chain rule",
    "hints": [
      "Identify the inner function 2 + x².",
      "Multiply the outer derivative 2u by the inner derivative 2x.",
      "Differentiate the expanded polynomial to check."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Identify the inner function 2 + x².",
        "expression": "(2+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(2+x^2)",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply the outer derivative 2u by the inner derivative 2x.",
        "expression": "x^4+4*x^2+4",
        "verification": {
          "kind": "equivalent",
          "left": "(2+x^2)^2",
          "right": "x^4+4*x^2+4"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate the expanded polynomial to check.",
        "expression": "4*x*(2+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(2+x^2)^2",
          "expected": "4*x*(2+x^2)"
        }
      }
    ],
    "family": "study-nested-2"
  },
  {
    "id": "derivative-study-quotient-2",
    "slug": "derivative-study-quotient-2",
    "topic": "derivative",
    "difficulty": "Hard",
    "title": "A rational turning point",
    "prompt": "Differentiate with respect to x.",
    "source": "x/(1+2*x^2)",
    "expected": "(1-2*x^2)/(1+2*x^2)^2",
    "answerLabel": "The derivative",
    "tags": [
      "quotient rule"
    ],
    "technique": "Quotient rule",
    "hints": [
      "Take numerator x and denominator 1 + 2x².",
      "Use (u′v − uv′)/v²; simplify the numerator.",
      "Check the derivative of the original quotient."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Take numerator x and denominator 1 + 2x².",
        "expression": "1+2*x^2",
        "verification": {
          "kind": "derivative",
          "source": "1+2*x^2",
          "expected": "4*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Use (u′v − uv′)/v²; simplify the numerator.",
        "expression": "(1+2*x^2-x*4*x)/(1+2*x^2)^2",
        "verification": {
          "kind": "equivalent",
          "left": "(1+2*x^2-x*4*x)/(1+2*x^2)^2",
          "right": "(1-2*x^2)/(1+2*x^2)^2"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Check the derivative of the original quotient.",
        "expression": "(1-2*x^2)/(1+2*x^2)^2",
        "verification": {
          "kind": "derivative",
          "source": "x/(1+2*x^2)",
          "expected": "(1-2*x^2)/(1+2*x^2)^2"
        }
      }
    ],
    "family": "study-quotient-2"
  },
  {
    "id": "limit-study-radical-2",
    "slug": "limit-study-radical-2",
    "topic": "limit",
    "difficulty": "Medium",
    "title": "The conjugate removes a zero",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "(sqrt(4+x)-2)/x",
    "expected": "0.25",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "rationalization"
    ],
    "technique": "Rationalization",
    "hints": [
      "Direct substitution produces 0/0.",
      "Multiply numerator and denominator by the conjugate, cancel x.",
      "The remaining denominator tends to twice the square root of the constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Direct substitution produces 0/0.",
        "expression": "(sqrt(4+x)-2)*(sqrt(4+x)+2)",
        "verification": {
          "kind": "equivalent",
          "left": "(sqrt(4+x)-2)*(sqrt(4+x)+2)",
          "right": "x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply numerator and denominator by the conjugate, cancel x.",
        "expression": "1/(sqrt(4+x)+2)",
        "verification": {
          "kind": "limit",
          "source": "1/(sqrt(4+x)+2)",
          "point": 0,
          "expected": 0.25
        }
      },
      {
        "title": "Check the result",
        "explanation": "The remaining denominator tends to twice the square root of the constant.",
        "expression": "0.25",
        "verification": {
          "kind": "limit",
          "source": "(sqrt(4+x)-2)/x",
          "point": 0,
          "expected": 0.25
        }
      }
    ],
    "family": "study-radical-2"
  },
  {
    "id": "limit-study-log-2",
    "slug": "limit-study-log-2",
    "topic": "limit",
    "difficulty": "Hard",
    "title": "The derivative hidden in a limit",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "ln(1+2*x)/x",
    "expected": "2",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "derivative definition"
    ],
    "technique": "Derivative definition",
    "hints": [
      "Recognize the difference quotient of ln(1+2x) at zero.",
      "The derivative is 2/(1+2x), and the function is differentiable near zero.",
      "Evaluate that derivative at x = 0."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Recognize the difference quotient of ln(1+2x) at zero.",
        "expression": "ln(1+2*x)/x",
        "verification": {
          "kind": "limit",
          "source": "ln(1+2*x)/x",
          "point": 0,
          "expected": 2
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The derivative is 2/(1+2x), and the function is differentiable near zero.",
        "expression": "2/(1+2*x)",
        "verification": {
          "kind": "limit",
          "source": "2/(1+2*x)",
          "point": 0,
          "expected": 2
        }
      },
      {
        "title": "Check the result",
        "explanation": "Evaluate that derivative at x = 0.",
        "expression": "2",
        "verification": {
          "kind": "limit",
          "source": "ln(1+2*x)/x",
          "point": 0,
          "expected": 2
        }
      }
    ],
    "family": "study-log-2"
  },
  {
    "id": "integral-study-log-3",
    "slug": "integral-study-log-3",
    "topic": "integral",
    "difficulty": "Medium",
    "title": "The logarithm hiding in a fraction",
    "prompt": "Find an antiderivative of the expression.",
    "source": "2*x/(3+x^2)",
    "expected": "ln(3+x^2)",
    "answerLabel": "An antiderivative",
    "tags": [
      "logarithmic substitution"
    ],
    "technique": "Logarithmic substitution",
    "hints": [
      "Use u = 3+x^2; its derivative is 2x.",
      "The integrand is u′/u, whose primitive is ln(u).",
      "Differentiate ln(u) using the chain rule. Add an arbitrary constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Use u = 3+x^2; its derivative is 2x.",
        "expression": "3+x^2",
        "verification": {
          "kind": "derivative",
          "source": "3+x^2",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The integrand is u′/u, whose primitive is ln(u).",
        "expression": "ln(3+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(3+x^2)",
          "integrand": "2*x/(3+x^2)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate ln(u) using the chain rule. Add an arbitrary constant.",
        "expression": "ln(3+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(3+x^2)",
          "integrand": "2*x/(3+x^2)"
        }
      }
    ],
    "family": "study-log-3"
  },
  {
    "id": "integral-study-parts-3",
    "slug": "integral-study-parts-3",
    "topic": "integral",
    "difficulty": "Hard",
    "title": "A scaled oscillation",
    "prompt": "Find an antiderivative of the expression.",
    "source": "x*cos(3*x)",
    "expected": "x*sin(3*x)/3+cos(3*x)/9",
    "answerLabel": "An antiderivative",
    "tags": [
      "integration by parts"
    ],
    "technique": "Integration by parts",
    "hints": [
      "Choose u = x and dv = cos(3x) dx.",
      "Integrate the cosine, then subtract the integral of sin(3x)/3.",
      "Differentiate both terms: the sine terms cancel."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Choose u = x and dv = cos(3x) dx.",
        "expression": "sin(3*x)/3",
        "verification": {
          "kind": "primitive",
          "candidate": "sin(3*x)/3",
          "integrand": "cos(3*x)"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Integrate the cosine, then subtract the integral of sin(3x)/3.",
        "expression": "x*sin(3*x)/3+cos(3*x)/9",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(3*x)/3+cos(3*x)/9",
          "integrand": "x*cos(3*x)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate both terms: the sine terms cancel.",
        "expression": "x*sin(3*x)/3+cos(3*x)/9",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(3*x)/3+cos(3*x)/9",
          "integrand": "x*cos(3*x)"
        }
      }
    ],
    "family": "study-parts-3"
  },
  {
    "id": "derivative-study-nested-3",
    "slug": "derivative-study-nested-3",
    "topic": "derivative",
    "difficulty": "Medium",
    "title": "A square inside a square",
    "prompt": "Differentiate with respect to x.",
    "source": "(3+x^2)^2",
    "expected": "4*x*(3+x^2)",
    "answerLabel": "The derivative",
    "tags": [
      "chain rule"
    ],
    "technique": "Chain rule",
    "hints": [
      "Identify the inner function 3 + x².",
      "Multiply the outer derivative 2u by the inner derivative 2x.",
      "Differentiate the expanded polynomial to check."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Identify the inner function 3 + x².",
        "expression": "(3+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(3+x^2)",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply the outer derivative 2u by the inner derivative 2x.",
        "expression": "x^4+6*x^2+9",
        "verification": {
          "kind": "equivalent",
          "left": "(3+x^2)^2",
          "right": "x^4+6*x^2+9"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate the expanded polynomial to check.",
        "expression": "4*x*(3+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(3+x^2)^2",
          "expected": "4*x*(3+x^2)"
        }
      }
    ],
    "family": "study-nested-3"
  },
  {
    "id": "derivative-study-quotient-3",
    "slug": "derivative-study-quotient-3",
    "topic": "derivative",
    "difficulty": "Hard",
    "title": "A rational turning point",
    "prompt": "Differentiate with respect to x.",
    "source": "x/(1+3*x^2)",
    "expected": "(1-3*x^2)/(1+3*x^2)^2",
    "answerLabel": "The derivative",
    "tags": [
      "quotient rule"
    ],
    "technique": "Quotient rule",
    "hints": [
      "Take numerator x and denominator 1 + 3x².",
      "Use (u′v − uv′)/v²; simplify the numerator.",
      "Check the derivative of the original quotient."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Take numerator x and denominator 1 + 3x².",
        "expression": "1+3*x^2",
        "verification": {
          "kind": "derivative",
          "source": "1+3*x^2",
          "expected": "6*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Use (u′v − uv′)/v²; simplify the numerator.",
        "expression": "(1+3*x^2-x*6*x)/(1+3*x^2)^2",
        "verification": {
          "kind": "equivalent",
          "left": "(1+3*x^2-x*6*x)/(1+3*x^2)^2",
          "right": "(1-3*x^2)/(1+3*x^2)^2"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Check the derivative of the original quotient.",
        "expression": "(1-3*x^2)/(1+3*x^2)^2",
        "verification": {
          "kind": "derivative",
          "source": "x/(1+3*x^2)",
          "expected": "(1-3*x^2)/(1+3*x^2)^2"
        }
      }
    ],
    "family": "study-quotient-3"
  },
  {
    "id": "limit-study-radical-3",
    "slug": "limit-study-radical-3",
    "topic": "limit",
    "difficulty": "Medium",
    "title": "The conjugate removes a zero",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "(sqrt(9+x)-3)/x",
    "expected": "0.16666666666666666",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "rationalization"
    ],
    "technique": "Rationalization",
    "hints": [
      "Direct substitution produces 0/0.",
      "Multiply numerator and denominator by the conjugate, cancel x.",
      "The remaining denominator tends to twice the square root of the constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Direct substitution produces 0/0.",
        "expression": "(sqrt(9+x)-3)*(sqrt(9+x)+3)",
        "verification": {
          "kind": "equivalent",
          "left": "(sqrt(9+x)-3)*(sqrt(9+x)+3)",
          "right": "x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply numerator and denominator by the conjugate, cancel x.",
        "expression": "1/(sqrt(9+x)+3)",
        "verification": {
          "kind": "limit",
          "source": "1/(sqrt(9+x)+3)",
          "point": 0,
          "expected": 0.16666666666666666
        }
      },
      {
        "title": "Check the result",
        "explanation": "The remaining denominator tends to twice the square root of the constant.",
        "expression": "0.16666666666666666",
        "verification": {
          "kind": "limit",
          "source": "(sqrt(9+x)-3)/x",
          "point": 0,
          "expected": 0.16666666666666666
        }
      }
    ],
    "family": "study-radical-3"
  },
  {
    "id": "limit-study-log-3",
    "slug": "limit-study-log-3",
    "topic": "limit",
    "difficulty": "Hard",
    "title": "The derivative hidden in a limit",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "ln(1+3*x)/x",
    "expected": "3",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "derivative definition"
    ],
    "technique": "Derivative definition",
    "hints": [
      "Recognize the difference quotient of ln(1+3x) at zero.",
      "The derivative is 3/(1+3x), and the function is differentiable near zero.",
      "Evaluate that derivative at x = 0."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Recognize the difference quotient of ln(1+3x) at zero.",
        "expression": "ln(1+3*x)/x",
        "verification": {
          "kind": "limit",
          "source": "ln(1+3*x)/x",
          "point": 0,
          "expected": 3
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The derivative is 3/(1+3x), and the function is differentiable near zero.",
        "expression": "3/(1+3*x)",
        "verification": {
          "kind": "limit",
          "source": "3/(1+3*x)",
          "point": 0,
          "expected": 3
        }
      },
      {
        "title": "Check the result",
        "explanation": "Evaluate that derivative at x = 0.",
        "expression": "3",
        "verification": {
          "kind": "limit",
          "source": "ln(1+3*x)/x",
          "point": 0,
          "expected": 3
        }
      }
    ],
    "family": "study-log-3"
  },
  {
    "id": "integral-study-log-5",
    "slug": "integral-study-log-5",
    "topic": "integral",
    "difficulty": "Medium",
    "title": "The logarithm hiding in a fraction",
    "prompt": "Find an antiderivative of the expression.",
    "source": "2*x/(5+x^2)",
    "expected": "ln(5+x^2)",
    "answerLabel": "An antiderivative",
    "tags": [
      "logarithmic substitution"
    ],
    "technique": "Logarithmic substitution",
    "hints": [
      "Use u = 5+x^2; its derivative is 2x.",
      "The integrand is u′/u, whose primitive is ln(u).",
      "Differentiate ln(u) using the chain rule. Add an arbitrary constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Use u = 5+x^2; its derivative is 2x.",
        "expression": "5+x^2",
        "verification": {
          "kind": "derivative",
          "source": "5+x^2",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The integrand is u′/u, whose primitive is ln(u).",
        "expression": "ln(5+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(5+x^2)",
          "integrand": "2*x/(5+x^2)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate ln(u) using the chain rule. Add an arbitrary constant.",
        "expression": "ln(5+x^2)",
        "verification": {
          "kind": "primitive",
          "candidate": "ln(5+x^2)",
          "integrand": "2*x/(5+x^2)"
        }
      }
    ],
    "family": "study-log-5"
  },
  {
    "id": "integral-study-parts-5",
    "slug": "integral-study-parts-5",
    "topic": "integral",
    "difficulty": "Hard",
    "title": "A scaled oscillation",
    "prompt": "Find an antiderivative of the expression.",
    "source": "x*cos(5*x)",
    "expected": "x*sin(5*x)/5+cos(5*x)/25",
    "answerLabel": "An antiderivative",
    "tags": [
      "integration by parts"
    ],
    "technique": "Integration by parts",
    "hints": [
      "Choose u = x and dv = cos(5x) dx.",
      "Integrate the cosine, then subtract the integral of sin(5x)/5.",
      "Differentiate both terms: the sine terms cancel."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Choose u = x and dv = cos(5x) dx.",
        "expression": "sin(5*x)/5",
        "verification": {
          "kind": "primitive",
          "candidate": "sin(5*x)/5",
          "integrand": "cos(5*x)"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Integrate the cosine, then subtract the integral of sin(5x)/5.",
        "expression": "x*sin(5*x)/5+cos(5*x)/25",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(5*x)/5+cos(5*x)/25",
          "integrand": "x*cos(5*x)"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate both terms: the sine terms cancel.",
        "expression": "x*sin(5*x)/5+cos(5*x)/25",
        "verification": {
          "kind": "primitive",
          "candidate": "x*sin(5*x)/5+cos(5*x)/25",
          "integrand": "x*cos(5*x)"
        }
      }
    ],
    "family": "study-parts-5"
  },
  {
    "id": "derivative-study-nested-5",
    "slug": "derivative-study-nested-5",
    "topic": "derivative",
    "difficulty": "Medium",
    "title": "A square inside a square",
    "prompt": "Differentiate with respect to x.",
    "source": "(5+x^2)^2",
    "expected": "4*x*(5+x^2)",
    "answerLabel": "The derivative",
    "tags": [
      "chain rule"
    ],
    "technique": "Chain rule",
    "hints": [
      "Identify the inner function 5 + x².",
      "Multiply the outer derivative 2u by the inner derivative 2x.",
      "Differentiate the expanded polynomial to check."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Identify the inner function 5 + x².",
        "expression": "(5+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(5+x^2)",
          "expected": "2*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply the outer derivative 2u by the inner derivative 2x.",
        "expression": "x^4+10*x^2+25",
        "verification": {
          "kind": "equivalent",
          "left": "(5+x^2)^2",
          "right": "x^4+10*x^2+25"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Differentiate the expanded polynomial to check.",
        "expression": "4*x*(5+x^2)",
        "verification": {
          "kind": "derivative",
          "source": "(5+x^2)^2",
          "expected": "4*x*(5+x^2)"
        }
      }
    ],
    "family": "study-nested-5"
  },
  {
    "id": "derivative-study-quotient-5",
    "slug": "derivative-study-quotient-5",
    "topic": "derivative",
    "difficulty": "Hard",
    "title": "A rational turning point",
    "prompt": "Differentiate with respect to x.",
    "source": "x/(1+5*x^2)",
    "expected": "(1-5*x^2)/(1+5*x^2)^2",
    "answerLabel": "The derivative",
    "tags": [
      "quotient rule"
    ],
    "technique": "Quotient rule",
    "hints": [
      "Take numerator x and denominator 1 + 5x².",
      "Use (u′v − uv′)/v²; simplify the numerator.",
      "Check the derivative of the original quotient."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Take numerator x and denominator 1 + 5x².",
        "expression": "1+5*x^2",
        "verification": {
          "kind": "derivative",
          "source": "1+5*x^2",
          "expected": "10*x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Use (u′v − uv′)/v²; simplify the numerator.",
        "expression": "(1+5*x^2-x*10*x)/(1+5*x^2)^2",
        "verification": {
          "kind": "equivalent",
          "left": "(1+5*x^2-x*10*x)/(1+5*x^2)^2",
          "right": "(1-5*x^2)/(1+5*x^2)^2"
        }
      },
      {
        "title": "Check the result",
        "explanation": "Check the derivative of the original quotient.",
        "expression": "(1-5*x^2)/(1+5*x^2)^2",
        "verification": {
          "kind": "derivative",
          "source": "x/(1+5*x^2)",
          "expected": "(1-5*x^2)/(1+5*x^2)^2"
        }
      }
    ],
    "family": "study-quotient-5"
  },
  {
    "id": "limit-study-radical-5",
    "slug": "limit-study-radical-5",
    "topic": "limit",
    "difficulty": "Medium",
    "title": "The conjugate removes a zero",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "(sqrt(25+x)-5)/x",
    "expected": "0.1",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "rationalization"
    ],
    "technique": "Rationalization",
    "hints": [
      "Direct substitution produces 0/0.",
      "Multiply numerator and denominator by the conjugate, cancel x.",
      "The remaining denominator tends to twice the square root of the constant."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Direct substitution produces 0/0.",
        "expression": "(sqrt(25+x)-5)*(sqrt(25+x)+5)",
        "verification": {
          "kind": "equivalent",
          "left": "(sqrt(25+x)-5)*(sqrt(25+x)+5)",
          "right": "x"
        }
      },
      {
        "title": "Apply the method",
        "explanation": "Multiply numerator and denominator by the conjugate, cancel x.",
        "expression": "1/(sqrt(25+x)+5)",
        "verification": {
          "kind": "limit",
          "source": "1/(sqrt(25+x)+5)",
          "point": 0,
          "expected": 0.1
        }
      },
      {
        "title": "Check the result",
        "explanation": "The remaining denominator tends to twice the square root of the constant.",
        "expression": "0.1",
        "verification": {
          "kind": "limit",
          "source": "(sqrt(25+x)-5)/x",
          "point": 0,
          "expected": 0.1
        }
      }
    ],
    "family": "study-radical-5"
  },
  {
    "id": "limit-study-log-5",
    "slug": "limit-study-log-5",
    "topic": "limit",
    "difficulty": "Hard",
    "title": "The derivative hidden in a limit",
    "prompt": "Evaluate the two-sided limit as x approaches 0.",
    "source": "ln(1+5*x)/x",
    "expected": "5",
    "answerLabel": "The limit",
    "point": 0,
    "tags": [
      "derivative definition"
    ],
    "technique": "Derivative definition",
    "hints": [
      "Recognize the difference quotient of ln(1+5x) at zero.",
      "The derivative is 5/(1+5x), and the function is differentiable near zero.",
      "Evaluate that derivative at x = 0."
    ],
    "solution": [
      {
        "title": "Recognize the structure",
        "explanation": "Recognize the difference quotient of ln(1+5x) at zero.",
        "expression": "ln(1+5*x)/x",
        "verification": {
          "kind": "limit",
          "source": "ln(1+5*x)/x",
          "point": 0,
          "expected": 5
        }
      },
      {
        "title": "Apply the method",
        "explanation": "The derivative is 5/(1+5x), and the function is differentiable near zero.",
        "expression": "5/(1+5*x)",
        "verification": {
          "kind": "limit",
          "source": "5/(1+5*x)",
          "point": 0,
          "expected": 5
        }
      },
      {
        "title": "Check the result",
        "explanation": "Evaluate that derivative at x = 0.",
        "expression": "5",
        "verification": {
          "kind": "limit",
          "source": "ln(1+5*x)/x",
          "point": 0,
          "expected": 5
        }
      }
    ],
    "family": "study-log-5"
  }
]
