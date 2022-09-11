import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-key-talents',
	templateUrl: './key-talents.component.html',
	styleUrls: ['./key-talents.component.scss'],
})
export class KeyTalentsComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;

	constructor() {}

	ngOnInit(): void {}
}
