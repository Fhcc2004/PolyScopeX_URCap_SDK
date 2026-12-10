/// <reference lib="webworker" />
import {
  OperatorScreenBehaviors,
  registerOperatorScreenBehavior
} from '@universal-robots/contribution-api';

const behaviors: OperatorScreenBehaviors = {
  factory: () => {
    return {
      type: "grau-eng-grau-eng-pallet-operater",
      version: "1.0.0",
    };
  },
};

registerOperatorScreenBehavior(behaviors);
