import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { combineLatest } from 'rxjs';
import { Level, Unit } from 'src/app/shared/models/org-structure';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgUnitSubmitComponent } from '../org-unit-submit/org-unit-submit.component';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	units: Unit[] = [];
	levels: Level[] = [];
	constructor(
		private orgUnitsList: OrgStructureUnitsService,
		private orgStructureService: OrgStructureService,
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		const id = this.activatedRoute.snapshot.paramMap.get('id');
		const getItem = this.orgStructureService.getItem(id);
		const unitsList = this.orgUnitsList.get({ id });

		combineLatest([getItem, unitsList]).subscribe(([orgStructure, units]) => {
			this.units = units;
			this.levels = orgStructure.levels;
		});
	}

	openCreateOrgUnitPopup(): void {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.result.then(
			result => {
				console.log('result', result);
			},
			error => {
				console.log('error', error);
			},
		);
	}
}
