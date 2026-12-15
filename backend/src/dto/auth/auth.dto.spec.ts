import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto, RegisterDto } from './auth.dto';
import { buildValidationException } from '../../utils/validation-exception.factory';

describe('Auth DTOs & Validation Exception Factory', () => {
  describe('RegisterDto', () => {
    const validateRegister = async (payload: Record<string, unknown>) => {
      const instance = plainToInstance(RegisterDto, payload);
      const errors = await validate(instance);
      return { instance, errors };
    };

    it('should accept valid registration input and trim/normalize name and email', async () => {
      const { instance, errors } = await validateRegister({
        name: '  John Doe  ',
        email: '  John.Doe@Example.COM ',
        password: 'Password123',
      });

      expect(errors).toHaveLength(0);
      expect(instance.name).toBe('John Doe');
      expect(instance.email).toBe('john.doe@example.com');
    });

    it('should reject empty fields and map primary field errors', async () => {
      const { errors } = await validateRegister({
        name: '   ',
        email: '',
        password: '',
      });

      const exception = buildValidationException(errors);
      const response = exception.getResponse() as {
        message: string[];
        errors: Record<string, string>;
      };

      expect(response.errors.name).toBe('Full name is required');
      expect(response.errors.email).toBe('Email address is required');
      expect(response.errors.password).toBe('Password is required');
    });

    it('should reject invalid name characters and short name', async () => {
      const { errors: shortErrors } = await validateRegister({
        name: 'A',
        email: 'john@example.com',
        password: 'Password123',
      });
      expect(shortErrors.map((e) => e.property)).toContain('name');

      const { errors: symbolErrors } = await validateRegister({
        name: 'John123!',
        email: 'john@example.com',
        password: 'Password123',
      });
      expect(symbolErrors.map((e) => e.property)).toContain('name');
    });

    it('should reject weak passwords or passwords with spaces', async () => {
      const weakCases = ['short1A', 'lowercase123', 'UPPERCASE123', 'NoNumbersHere', 'Pass 1234'];
      for (const password of weakCases) {
        const { errors } = await validateRegister({
          name: 'John Doe',
          email: 'john@example.com',
          password,
        });
        expect(errors.map((e) => e.property)).toContain('password');
      }
    });

    it('should reject invalid email format', async () => {
      const { errors } = await validateRegister({
        name: 'John Doe',
        email: 'not-an-email',
        password: 'Password123',
      });

      const exception = buildValidationException(errors);
      const response = exception.getResponse() as { errors: Record<string, string> };
      expect(response.errors.email).toBe('Please enter a valid email address');
    });
  });

  describe('LoginDto', () => {
    const validateLogin = async (payload: Record<string, unknown>) => {
      const instance = plainToInstance(LoginDto, payload);
      const errors = await validate(instance);
      return { instance, errors };
    };

    it('should accept valid login credentials and normalize email', async () => {
      const { instance, errors } = await validateLogin({
        email: '  JOHN@Example.com ',
        password: 'any-legacy-password',
      });

      expect(errors).toHaveLength(0);
      expect(instance.email).toBe('john@example.com');
    });

    it('should return per-field errors for missing email and password', async () => {
      const { errors } = await validateLogin({
        email: '',
        password: '',
      });

      const exception = buildValidationException(errors);
      const response = exception.getResponse() as { errors: Record<string, string> };
      expect(response.errors.email).toBe('Email address is required');
      expect(response.errors.password).toBe('Password is required');
    });
  });
});
