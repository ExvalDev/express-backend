import { Language } from '../enums/Language';

export default interface JWTPayload {
  id: string;
  session: string;
  language: Language;
}
