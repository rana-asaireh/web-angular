import { MissingTranslationHandler, MissingTranslationHandlerParams } from '@ngx-translate/core';

export class CustomMissingTranslationHandler implements MissingTranslationHandler {
	handle(params: MissingTranslationHandlerParams): string {
		if (params.interpolateParams) {
			return (params.interpolateParams as any).Default || params.key;
		}
		return params.key;
	}
}
