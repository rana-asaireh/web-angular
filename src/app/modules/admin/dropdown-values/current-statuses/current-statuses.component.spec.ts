import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentStatusesComponent } from './current-statuses.component';

describe('CurrentStatusesComponent', () => {
	let component: CurrentStatusesComponent;
	let fixture: ComponentFixture<CurrentStatusesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CurrentStatusesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CurrentStatusesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
