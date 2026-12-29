package Problem;

public class PrimeNumber {
	public static void main(String[]args) {
		int n=10;
		int count=0;
		int num=1;
		
		while(count<n) {
			num++;
			int i;
			for(i=2;i<num;i++) {
				if(num%i==0) {
					break;
				}
			}
			if(i==num) {
				count++;
			}
		}
		System.out.println(n+"Nth prime number is:"+num);
	}
		
}
 