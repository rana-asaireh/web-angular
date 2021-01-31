import { Component, OnInit } from '@angular/core';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	constructor(private orgUnitsList: OrgStructureUnitsService) {}

	ngOnInit(): void {
		this.orgUnitsList.get().subscribe(result => {
			console.log(result);
		});
	}
}
