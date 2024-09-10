import { Pipe, PipeTransform } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Pipe({
	name: 'DynamicInputSchemaFillAnswer',
})
export class DynamicInputSchemaFillAnswerPipe implements PipeTransform {
	transform(schema: DynamicInput, answer: string | boolean): DynamicInput {
		return {
			...schema,
			...(typeof answer === 'boolean' ? { value: answer } : { answer: [answer || ''] }),
		};
	}
}
