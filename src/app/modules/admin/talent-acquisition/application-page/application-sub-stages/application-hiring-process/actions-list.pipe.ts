import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'actionsList',
})
export class ActionsListPipe implements PipeTransform {
	// return action list of current stage action
	transform(actionName: string, actions: any): any {
		return actions.find((action: any) => {
			return action.name === actionName;
		});
	}
}
