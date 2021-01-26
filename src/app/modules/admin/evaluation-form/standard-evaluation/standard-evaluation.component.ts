import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'hyr-standard-evaluation',
  templateUrl: './standard-evaluation.component.html',
  styleUrls: ['./standard-evaluation.component.scss']
})
export class StandardEvaluationComponent implements OnInit {

  constructor(private route: ActivatedRoute, private router: Router) { }

  ngOnInit(): void {
  }

  goBack(): void{
    this.router.navigate(['../'], {relativeTo: this.route}); 
  }

}
