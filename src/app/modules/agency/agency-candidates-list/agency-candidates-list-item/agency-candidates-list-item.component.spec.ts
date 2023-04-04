import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCandidatesListItemComponent } from './agency-candidates-list-item.component';

describe('AgencyCandidatesListItemComponent', () => {
	let component: AgencyCandidatesListItemComponent;
	let fixture: ComponentFixture<AgencyCandidatesListItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyCandidatesListItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyCandidatesListItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
