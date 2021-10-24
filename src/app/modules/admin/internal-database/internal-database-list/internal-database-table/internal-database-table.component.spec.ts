import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabaseTableComponent } from './internal-database-table.component';

describe('InternalDatabaseTableComponent', () => {
	let component: InternalDatabaseTableComponent;
	let fixture: ComponentFixture<InternalDatabaseTableComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabaseTableComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabaseTableComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
