import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabaseItemComponent } from './internal-database-item.component';

describe('InternalDatabaseItemComponent', () => {
	let component: InternalDatabaseItemComponent;
	let fixture: ComponentFixture<InternalDatabaseItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabaseItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabaseItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
