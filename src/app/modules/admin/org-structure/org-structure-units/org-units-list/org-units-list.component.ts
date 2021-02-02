import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { Level, Unit } from 'src/app/shared/models/org-structure';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	units: Unit[] = [];
	levels: Level[] = [];
	orgStructId = '';
	constructor(
		private orgUnitsList: OrgStructureUnitsService,
		private orgStructureService: OrgStructureService,
		private router: Router,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.orgStructId = this.route.snapshot.params.id;
		const getItem = this.orgStructureService.getItem(this.orgStructId);
		const unitsList = this.orgUnitsList.get(this.orgStructId, { limit: 100 });

		combineLatest([getItem, unitsList]).subscribe(([orgStructure, units]) => {
			this.units = units;
			this.levels = orgStructure.levels;
		});
	}
	onEdit(): void {
		this.router.navigate([`admin/org-structure/update/${this.orgStructId}`]);
	}
	onPreview(): void {
		this.router.navigate([`admin/org-structure/preview/${this.orgStructId}`]);
	}
}
