import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabaseListComponent } from './internal-database-list.component';

describe('InternalDatabaseListComponent', () => {
	let component: InternalDatabaseListComponent;
	let fixture: ComponentFixture<InternalDatabaseListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabaseListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabaseListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
