export { company, paymentCard, person, vehicle } from './fake-data.js';
export { withSeed } from './seed.js';
export type {
    Company,
    CompanyOptions,
    FakeDataOptions,
    PaymentCardOptions,
    Person,
    PersonOptions,
    PersonPixType,
    PixKey,
    Sex,
    TestPaymentCard,
    Vehicle,
    VehicleOptions,
} from './types.js';

// Reexportados de @capibr/core para bastar um único import.
export { ReasonCode, ValidationException } from '@capibr/core';
