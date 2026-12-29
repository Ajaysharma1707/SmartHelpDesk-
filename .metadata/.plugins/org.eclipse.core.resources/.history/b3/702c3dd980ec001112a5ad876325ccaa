package Problem;

public class SOD {
	public static void main(String[]args) {
		int num=12345;
		int sum=0;
		while(num>0) {
			sum+=num%10;
			num=num/10;
			if(num==0 && sum>9) {
				num=sum;
				sum=0;
			}
		}
		System.out.println(sum);
	}
}
