import { Component, OnInit } from '@angular/core';
import { OrgStructureUnitsService } from '../org-structure-units/services/org-structure-units.service';

@Component({
	selector: 'hyr-org-structure-preview',
	templateUrl: './org-structure-preview.component.html',
	styleUrls: ['./org-structure-preview.component.scss'],
})
export class OrgStructurePreviewComponent implements OnInit {
	node = {
		children: [],
	};

	constructor(private unitsService: OrgStructureUnitsService) {}

	ngOnInit(): void {
		this.unitsService.getTree().subscribe(result => {
			this.node.children = result;
			console.log(result);
		});
	}
}
