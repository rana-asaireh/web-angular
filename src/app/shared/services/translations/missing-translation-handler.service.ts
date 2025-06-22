import { MissingTranslationHandler, MissingTranslationHandlerParams } from '@ngx-translate/core';

export class CustomMissingTranslationHandler implements MissingTranslationHandler {
	handle({ key }: MissingTranslationHandlerParams): string {
		return key?.split('.')?.pop() || key;
	}
}
