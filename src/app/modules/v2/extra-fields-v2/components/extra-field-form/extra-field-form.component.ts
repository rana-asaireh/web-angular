import { Component } from '@angular/core';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';

@Component({
	selector: 'hyr-extra-field-form',
	templateUrl: './extra-field-form.component.html',
	styleUrls: ['./extra-field-form.component.scss'],
})
export class ExtraFieldFormComponent {
	constructor(public extraFieldsService: ExtraFieldsService) {}
}
