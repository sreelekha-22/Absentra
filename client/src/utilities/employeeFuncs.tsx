
  export function getCurrentUser(){
     let currentUserString=localStorage.getItem('currentEmployee');
        let currentUser;
        if(currentUserString){
             currentUser = JSON.parse(currentUserString);
    
        }
        return currentUser;
  }
  