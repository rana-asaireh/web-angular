import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-certificates',
	templateUrl: './certificates.component.html',
	styleUrls: ['./certificates.component.scss'],
})
export class CertificatesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.certificates;

	constructor() {}

	ngOnInit(): void {}
}
