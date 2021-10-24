import { Component, OnInit } from '@angular/core';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants';

@Component({
	selector: 'hyr-employee-general-information',
	templateUrl: './employee-general-information.component.html',
	styleUrls: ['./employee-general-information.component.scss'],
})
export class EmployeeGeneralInformationComponent implements OnInit {
	profileImage: any;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	constructor() {}

	ngOnInit(): void {}
}
