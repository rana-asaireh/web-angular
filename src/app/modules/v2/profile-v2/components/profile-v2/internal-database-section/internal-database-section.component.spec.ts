import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabaseSectionComponent } from './internal-database-section.component';

describe('InternalDatabaseSectionComponent', () => {
	let component: InternalDatabaseSectionComponent;
	let fixture: ComponentFixture<InternalDatabaseSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabaseSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabaseSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
