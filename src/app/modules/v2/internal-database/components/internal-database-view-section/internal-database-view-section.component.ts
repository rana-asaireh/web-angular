import { Component, Input, OnInit } from '@angular/core';
import { InternalDatabaseService } from '@modules/admin/internal-database/service/internal-database.service';

@Component({
	selector: 'hyr-internal-database-view-section',
	templateUrl: './internal-database-view-section.component.html',
	styleUrls: ['./internal-database-view-section.component.scss'],
})
export class InternalDatabaseViewSectionComponent implements OnInit {
	@Input() internalDatabaseFields: any;
	constructor(private internalDatabaseService: InternalDatabaseService) {}

	ngOnInit(): void {
		console.log(this.internalDatabaseService);
	}
}
