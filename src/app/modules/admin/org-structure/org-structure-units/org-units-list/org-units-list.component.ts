import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OrgUnitSubmitComponent } from '../org-unit-submit/org-unit-submit.component';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	constructor(private orgUnitsList: OrgStructureUnitsService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.orgUnitsList.get().subscribe(result => {
			console.log(result);
		});
	}

	openCreateOrgUnitPopup() {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.result.then(
			result => {
				console.log(result);
			},
			error => {
				console.log(error);
			},
		);
	}
}
