import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-certificates-item',
	templateUrl: './certificates-item.component.html',
	styleUrls: ['./certificates-item.component.scss'],
})
export class CertificatesItemComponent implements OnInit {
	@Input() field = { certificate: '', institute_name: '', start_date: '', end_date: '' };

	constructor() {}

	ngOnInit(): void {}
}
