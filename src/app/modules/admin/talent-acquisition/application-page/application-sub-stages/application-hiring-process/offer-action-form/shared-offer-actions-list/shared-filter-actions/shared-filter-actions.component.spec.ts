import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedFilterActionsComponent } from './shared-filter-actions.component';

describe('SharedSearchFiltersComponent', () => {
	let component: SharedFilterActionsComponent;
	let fixture: ComponentFixture<SharedFilterActionsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedFilterActionsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedFilterActionsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
