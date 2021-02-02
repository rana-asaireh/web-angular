import { Component, OnInit, ElementRef, ViewChild, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit {
	@Input() categories: any;
	@ViewChild('logoDiv')
	logoDiv: ElementRef | undefined;
	@ViewChild('formHeadDiv')
	formHeadDiv: ElementRef | undefined;
	@ViewChild('outerDiv')
	outerDiv: ElementRef | undefined;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
