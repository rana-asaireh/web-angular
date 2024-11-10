import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-key-talents',
	templateUrl: './key-talents.component.html',
	styleUrls: ['./key-talents.component.scss'],
})
export class KeyTalentsComponent {
	dropdownValues = DROPDOWN_VALUES;
}
