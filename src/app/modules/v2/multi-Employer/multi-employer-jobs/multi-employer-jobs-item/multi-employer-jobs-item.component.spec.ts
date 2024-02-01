import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerJobsItemComponent } from './multi-employer-jobs-item.component';

describe('MultiEmployerJobsItemComponent', () => {
	let component: MultiEmployerJobsItemComponent;
	let fixture: ComponentFixture<MultiEmployerJobsItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerJobsItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerJobsItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
